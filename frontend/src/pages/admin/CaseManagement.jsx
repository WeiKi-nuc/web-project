import { Link } from 'react-router-dom';

export default function CaseManagement() {
  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-white">Case Management</h1>
        <button className="px-6 py-2 bg-yellow-500 hover:bg-yellow-400 rounded-lg text-black font-semibold transition-colors">
          + Add New Case
        </button>
      </div>

      <div className="bg-gray-800/50 rounded-xl p-8 border border-gray-700 text-center">
        <span className="text-6xl mb-4 block">📦</span>
        <p className="text-gray-400 mb-4">Case management interface</p>
        <p className="text-gray-500 text-sm">Add, edit, or remove cases and items</p>
      </div>
    </div>
  );
}
