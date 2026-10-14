# 연구 프로젝트 지도 · 2026-09-22

사용자는 Python을 처음 배우며, 노트북만으로 실용 AI와 이동·균형 Physical AI의 모델·시뮬레이션을 경험하고 연구로 발전시키려 한다. 기존 앱은 개별 코드와 강의 지도를 제공하지만, 무엇을 읽어 어떤 연구 질문을 만들고 어떤 근거를 제출해야 하는지 연결이 약했다. 이는 대화와 현재 경로를 확인한 관찰이며 사용 빈도나 학습 효과를 측정한 결과는 아니다.

이번 변화는 3개 프로젝트 × 7단계 지도다. 인지적 도제의 관찰·안내·지원 축소·설명·성찰과 CS229의 제안서·중간 결과·보고서 구조를 참고하여 앱에 맞게 재설계한다. 대학 제휴·실제 교수 검토·자동 연구 역량 인증을 제공하지 않는다. 처음 사용자에게는 실행 가능한 기준 실험과 지정 독해 범위, 연구 질문, 노트 필드와 자기 점검 기준을 제공한다. 기존 코드·강의·최신 논문 탐구에서 내려갔다가 원래 연구 단계로 돌아온다.

우선 범위는 CartPole 균형, 문서 분류, 수요 예측이다. 실제 로봇 전개, 대규모 GPU 학습, 개인 데이터 업로드와 자동 심사는 이번 범위에 포함하지 않는다. 노트북은 독립 실행용이며 브라우저의 짧은 Python 실습과 실행 환경이 다르다. 노트북 다운로드를 실행 완료로 처리하지 않는다.

설계 가설: 자료별 읽을 범위·지도 질문·결과물·평가 기준이 있으면 단순 링크 모음보다 다음 행동이 명확해질 것이다. 반증 조건: 사용자가 안내를 읽고도 첫 실행·연구 질문·다음 자료를 선택하지 못하거나 기록을 완료해도 근거를 설명하지 못한다면 단계와 문항을 재설계한다. 현재 효과 검증은 하지 않았다.

근거: https://www.isls.org/research-topics/cognitive-apprenticeship/ ; https://cs229.stanford.edu/materials/projectGuidelines.pdf ; https://underactuated.mit.edu/ ; https://gymnasium.farama.org/environments/classic_control/cart_pole/ ; https://scikit-learn.org/stable/auto_examples/text/plot_document_classification_20newsgroups.html ; https://scikit-learn.org/stable/auto_examples/applications/plot_time_series_lagged_features.html

디자인: UI 스킬 검색의 편집형 계층·격자 원칙은 사용하되, 포트폴리오 전환 패턴과 영문 세리프 권장은 학습 작업에 맞지 않아 적용하지 않는다. 기존 Pretendard·세이지 계열을 유지하고 프로젝트 선택, 단계 지도, 작업 탭으로 정보를 나눈다.
