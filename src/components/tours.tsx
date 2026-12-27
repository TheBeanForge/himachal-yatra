import Image from 'next/image';
import Link from 'next/link';
import type { Tour } from '@/lib/content';
import { photo } from '@/lib/format';
export const TourTiles = ({ tours, say }: { tours: Tour[]; say?: boolean }) => <div className={say ? 'tiles say-more' : 'tiles'}>{tours.map(t => <Link key={t.id} className="tile" href={`/tours/${t.slug}`}><Image src={photo(t.photo)} alt="" fill sizes="(max-width:700px) 46vw, 310px" quality={70} /><span><b>{t.name}</b>{say && <small>{t.tagline}</small>}</span></Link>)}</div>;
