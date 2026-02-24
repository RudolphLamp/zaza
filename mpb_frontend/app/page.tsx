import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-base-200 p-8">
      <div className="mx-auto max-w-md">
        <div className="card bg-base-100 shadow-xl">
          <div className="card-body">
            <h1 className="card-title">daisyUI is working</h1>
            <p>Use this as a quick visual check for your setup.</p>
            <label className="form-control w-full">
              <span className="label-text mb-2">Sample input</span>
              <input className="input input-bordered w-full" placeholder="Type here" />
            </label>
            <div className="card-actions justify-end">
              <Link href="/users" className="btn btn-secondary">Take me to users example</Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
