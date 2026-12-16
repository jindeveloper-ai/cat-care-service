function App() {
  return (
    <main className="welcome">
      <div className="welcome__card">
        <span className="welcome__eyebrow">CAT CARE SERVICE</span>
        <h1>개발 환경이 준비됐어요.</h1>
        <p>React와 TypeScript로 반려묘 돌봄 서비스를 만들어 보세요.</p>
        <div className="welcome__stack" aria-label="기술 스택">
          <span>React</span>
          <span>TypeScript</span>
          <span>Vite</span>
        </div>
      </div>
    </main>
  );
}

export default App;
