"""숫자 하나를 학습시키기: 추가 패키지 없이 python learn_number.py 실행."""

def learn(initial=-2.0, learning_rate=0.1, steps=20):
    w = initial
    for step in range(steps):
        loss = (w - 3) ** 2
        gradient = 2 * (w - 3)
        print(f"{step:2d}번: 추측={w:9.4f}, 오차={loss:12.4f}")
        w -= learning_rate * gradient
    return w

if __name__ == "__main__":
    result = learn()
    assert abs(result - 3) < 0.1
    print("\n학습률을 1.1로 바꾸면 어떻게 될까요?")
    learn(learning_rate=1.1, steps=10)
