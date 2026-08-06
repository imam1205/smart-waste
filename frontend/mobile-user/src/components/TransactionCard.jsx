import { Droplets, ArrowUp } from 'lucide-react';
import './TransactionCard.css';

export default function TransactionCard({ deposit, index = 0 }) {
  const date = new Date(deposit.created_at);
  const day = date.getDate().toString().padStart(2, '0');
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const month = monthNames[date.getMonth()];
  const year = date.getFullYear();

  const weightKg = (deposit.weight / 1000).toFixed(1);
  const formattedReward = new Intl.NumberFormat('id-ID').format(deposit.reward_amount);

  return (
    <div
      className="transaction-card animate-fade-in-up"
      style={{ animationDelay: `${index * 0.08}s`, opacity: 0 }}
    >
      <div className="transaction-date-block">
        <span className="transaction-day">{day}</span>
        <span className="transaction-month">{month}</span>
      </div>

      <div className="transaction-info">
        <div className="transaction-type">
          <Droplets size={14} />
          <span>Setor Minyak</span>
        </div>
        <span className="transaction-detail">
          {date.toLocaleDateString('id-ID', { weekday: 'long' })}, {year}
        </span>
      </div>

      <div className="transaction-amount">
        <span className="transaction-weight">{weightKg} kg</span>
        <span className="transaction-reward">
          <ArrowUp size={12} />
          Rp{formattedReward}
        </span>
      </div>
    </div>
  );
}
