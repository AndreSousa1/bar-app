import axios from 'axios';
import { useEffect, useState } from 'react';

export default function App() {
  const [status, setStatus] = useState<string>('Carregando...');

  useEffect(() => {
    const base = import.meta.env.VITE_API_URL;
    const url = `${base}/health`;

    axios
      .get(url)
      .then((res) => setStatus('API OK: ' + JSON.stringify(res.data)))
      .catch((e) => setStatus('API fora do ar: ' + (e?.message ?? 'erro desconhecido')));
  }, []);

  return (
    <div style={{ fontFamily: 'sans-serif', padding: 16 }}>
      <h1>Bar Web</h1>
      <p>{status}</p>
    </div>
  );
}
