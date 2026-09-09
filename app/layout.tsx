import type {Metadata} from 'next';
import './globals.css';
export const metadata:Metadata={title:'AI Field Lab — 직접 만드는 AI',description:'기초부터 Transformer와 하네스 엔지니어링까지, 실험으로 배우는 한국어 AI 연구실.'};
export default function RootLayout({children}:Readonly<{children:React.ReactNode}>){return <html lang="ko"><body>{children}</body></html>}
