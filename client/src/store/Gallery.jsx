import { useEffect, useState } from 'react';
import api from '../shared/api';

export default function Gallery() {
  const [imgs, setImgs] = useState(null);
  useEffect(() => { api.get('/content/gallery').then((r) => setImgs(r.data)).catch(() => setImgs([])); }, []);
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="font-display text-4xl font-bold">Gallery</h1>
      {imgs?.length === 0 && <p className="mt-6 text-slate-500">Photos will appear here once they are added in the admin dashboard.</p>}
      <div className="mt-8 columns-2 gap-4 md:columns-3 lg:columns-4">{imgs?.map((g) => <img key={g.id} src={g.image} alt={g.caption || 'Cutibo gallery'} loading="lazy" className="mb-4 w-full rounded-2xl" />)}</div>
    </div>
  );
}
