import "./App.css";

function App() {
  return (
    <div className="app-wrapper">
      <header className="app-header">
        <span className="app-header__tag">Taller 9 · Plataforma Inmobiliaria</span>
        <h1 className="app-header__title">Catálogo Inmobiliario NoSQL</h1>
        <p className="app-header__subtitle">
          Aplicación de solo consulta con Cloud Firestore sobre la colección{" "}
          <code>propiedades</code>.
        </p>
      </header>
    </div>
  );
}

export default App;
