"""작은 문자 Transformer를 처음부터 훈련합니다.
준비: python -m pip install torch
실행: python tiny_transformer.py --steps 150
짧은 점검: python tiny_transformer.py --steps 2 --check
학습용 작은 데이터이므로 실제 언어 능력이나 일반 성능을 평가하지 않습니다.
"""
import argparse
import math
from pathlib import Path
import torch
from torch import nn
from torch.nn import functional as F


def make_data():
    subjects = ["고양이", "강아지", "여우", "토끼", "아이", "새"]
    places = ["정원에서", "숲에서", "집에서", "길에서", "창가에서"]
    actions = ["쉬고 있다", "친구를 기다린다", "노래를 듣는다", "하늘을 본다", "공을 찾는다"]
    lines = [f"{s}는 {p} {a}.\n" for s in subjects for p in places for a in actions]
    # 문장별로 나눈 뒤 연결. 재현을 위해 고정 seed 사용.
    g = torch.Generator().manual_seed(42)
    order = torch.randperm(len(lines), generator=g).tolist()
    split = int(len(lines) * .8)
    return ''.join(lines[i] for i in order[:split]), ''.join(lines[i] for i in order[split:])


class Block(nn.Module):
    def __init__(self, width, heads, context):
        super().__init__()
        assert width % heads == 0
        self.heads = heads
        self.head_dim = width // heads
        self.norm1 = nn.LayerNorm(width)
        self.norm2 = nn.LayerNorm(width)
        self.qkv = nn.Linear(width, width * 3)
        self.proj = nn.Linear(width, width)
        self.ffn = nn.Sequential(nn.Linear(width, width * 4), nn.GELU(), nn.Linear(width * 4, width))
        self.register_buffer('mask', torch.tril(torch.ones(context, context, dtype=torch.bool)))

    def forward(self, x):
        batch, length, width = x.shape
        q, k, v = self.qkv(self.norm1(x)).chunk(3, dim=-1)
        def separate_heads(t):
            return t.view(batch, length, self.heads, self.head_dim).transpose(1, 2)
        q, k, v = map(separate_heads, (q, k, v))
        scores = q @ k.transpose(-2, -1) / math.sqrt(self.head_dim)
        scores = scores.masked_fill(~self.mask[:length, :length], float('-inf'))
        weights = F.softmax(scores, dim=-1)
        mixed = (weights @ v).transpose(1, 2).contiguous().view(batch, length, width)
        x = x + self.proj(mixed)
        return x + self.ffn(self.norm2(x))


class TinyTransformer(nn.Module):
    def __init__(self, vocab_size, width=64, heads=4, layers=2, context=32):
        super().__init__()
        self.context = context
        self.tokens = nn.Embedding(vocab_size, width)
        self.positions = nn.Embedding(context, width)
        self.blocks = nn.Sequential(*[Block(width, heads, context) for _ in range(layers)])
        self.norm = nn.LayerNorm(width)
        self.output = nn.Linear(width, vocab_size)

    def forward(self, ids):
        length = ids.shape[1]
        pos = torch.arange(length, device=ids.device)
        x = self.tokens(ids) + self.positions(pos)
        return self.output(self.norm(self.blocks(x)))


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--steps', type=int, default=150)
    parser.add_argument('--context', type=int, default=32)
    parser.add_argument('--width', type=int, default=64)
    parser.add_argument('--layers', type=int, default=2)
    parser.add_argument('--seed', type=int, default=42)
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    if not 1 <= args.steps <= 100000 or not 4 <= args.context <= 128:
        parser.error('steps는 1~100000, context는 4~128 범위로 지정하세요.')
    if args.width < 4 or args.width % 4 != 0 or not 1 <= args.layers <= 12:
        parser.error('width는 양의 4 배수, layers는 1~12로 지정하세요.')
    torch.manual_seed(args.seed)
    torch.set_num_threads(min(4, torch.get_num_threads()))
    train_text, val_text = make_data()
    # 어휘는 훈련 텍스트에서만 구성. 검증에 없는 문자가 있으면 명시적으로 실패.
    vocab = sorted(set(train_text))
    stoi = {c: i for i, c in enumerate(vocab)}
    if not set(val_text).issubset(stoi):
        raise ValueError('검증 데이터에 새 문자가 있습니다. UNK 토큰 처리를 추가해 보세요.')
    encode = lambda text: torch.tensor([stoi[c] for c in text], dtype=torch.long)
    train_ids, val_ids = encode(train_text), encode(val_text)
    model = TinyTransformer(len(vocab), args.width, 4, args.layers, args.context)
    optimizer = torch.optim.AdamW(model.parameters(), lr=0.003)

    def batch(data, generator=None):
        starts = torch.randint(len(data) - args.context, (16,), generator=generator)
        x = torch.stack([data[i:i+args.context] for i in starts])
        y = torch.stack([data[i+1:i+args.context+1] for i in starts])
        return x, y

    # 고정된 검증 배치: 비교할 때 매번 같은 문제를 봅니다.
    vx, vy = batch(val_ids, torch.Generator().manual_seed(99))
    @torch.no_grad()
    def validation():
        model.eval()
        result = F.cross_entropy(model(vx).reshape(-1, len(vocab)), vy.reshape(-1)).item()
        model.train()
        return result

    initial_loss = validation()
    print(f'파라미터 {sum(p.numel() for p in model.parameters()):,}개, 시작 검증 손실 {initial_loss:.4f}')
    for step in range(args.steps):
        x, y = batch(train_ids)
        optimizer.zero_grad()
        logits = model(x)
        loss = F.cross_entropy(logits.reshape(-1, len(vocab)), y.reshape(-1))
        if not torch.isfinite(loss):
            raise RuntimeError('손실이 유한하지 않습니다. 설정과 데이터를 확인하세요.')
        loss.backward()
        nn.utils.clip_grad_norm_(model.parameters(), 1.0)
        optimizer.step()
        if step % 25 == 0 or step == args.steps - 1:
            print(f'{step+1:4d}회 | 훈련 {loss.item():.4f} | 검증 {validation():.4f}')

    model.eval()
    with torch.no_grad():
        # 인과 마스크 검사: 미래 입력 변경이 이전 logits에 영향을 주면 안 됩니다.
        a = vx[:1].clone()
        b = a.clone()
        b[:, -1] = (b[:, -1] + 1) % len(vocab)
        assert torch.allclose(model(a)[:, :-1], model(b)[:, :-1], atol=1e-6)
        generated = encode('고양이')[None, :]
        for _ in range(100):
            logits = model(generated[:, -args.context:])[:, -1, :]
            token = torch.multinomial(F.softmax(logits / .8, dim=-1), num_samples=1)
            generated = torch.cat([generated, token], dim=1)
    print('\n생성한 글:\n' + ''.join(vocab[i] for i in generated[0].tolist()))
    print('\n인과 마스크 검사 통과. 작은 인공 데이터이므로 일반 언어 능력을 뜻하지 않습니다.')
    if not args.check:
        checkpoint = Path('tiny_transformer_checkpoint.pt')
        if checkpoint.exists():
            print('같은 이름의 저장 파일이 있어 덮어쓰지 않았습니다.')
        else:
            torch.save({'weights': model.state_dict(), 'vocab': vocab, 'config': vars(args)}, checkpoint)
            print(f'가중치 저장: {checkpoint.resolve()}')
    return initial_loss, validation()

if __name__ == '__main__':
    main()
