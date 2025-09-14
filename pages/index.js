// pages/index.js
import Link from 'next/link';
export default function Home() {
  return (
    <main style={{padding:20}}>
      <h1>Notes SaaS Starter</h1>
      <p>Use the <Link href="/login">login page</Link> to sign in with seeded users.</p>
    </main>
  );
}
