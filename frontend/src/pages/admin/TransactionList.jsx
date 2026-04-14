import { Link } from 'react-router-dom';

export default function TransactionList() {
  return (
    <div>
      <h1 className="text-3xl font-bold text-white mb-8">Transactions</h1>

      <div className="bg-gray-800/50 rounded-xl p-8 border border-gray-700 text-center">
        <span className="text-6xl mb-4 block">💳</span>
        <p className="text-gray-400 mb-4">Transaction history for all users</p>
        <p className="text-gray-500 text-sm">Deposits, withdrawals, and purchases</p>
      </div>
    </div>
  );
}
