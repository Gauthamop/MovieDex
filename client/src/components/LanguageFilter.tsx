'use client';

import { useRouter, useSearchParams } from 'next/navigation';

const languages = [
  { code: '', name: 'All Languages' },
  { code: 'en', name: 'English' },
  { code: 'hi', name: 'Hindi' },
  { code: 'es', name: 'Spanish' },
  { code: 'ko', name: 'Korean' },
  { code: 'ja', name: 'Japanese' },
  { code: 'fr', name: 'French' },
  { code: 'te', name: 'Telugu' },
  { code: 'ta', name: 'Tamil' },
];

export default function LanguageFilter({ initialLanguage }: { initialLanguage: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    const params = new URLSearchParams(searchParams.toString());
    
    if (val) {
      params.set('lang', val);
    } else {
      params.delete('lang');
    }
    
    router.push(`/explore?${params.toString()}`);
  };

  return (
    <div className="relative">
      <select 
        value={initialLanguage}
        onChange={handleLanguageChange}
        className="bg-black/40 border border-white/10 rounded-lg px-4 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 appearance-none pr-8 cursor-pointer"
      >
        {languages.map(l => (
          <option key={l.code} value={l.code} className="bg-zinc-900">{l.name}</option>
        ))}
      </select>
      <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
        <svg className="w-4 h-4 text-white/40" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
      </div>
    </div>
  );
}
