import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
      <span className="text-8xl mb-6">🔍</span>
      <h1 className="text-4xl font-bold text-white mb-4">Page Not Found</h1>
      <p className="text-gray-400 mb-8">The page you're looking for doesn't exist.</p>
      <Link
        to="/"
        className="px-8 py-3 bg-yellow-500 hover:bg-yellow-400 rounded-lg text-black font-semibold transition-colors"
      >
        Go Home
      </Link>
    </div>
  );
}
