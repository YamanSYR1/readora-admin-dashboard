import { getInitials } from '@/utils/format';
import './Avatar.css';

//بيعمل الدائرة وجواتا اول حرف من اسم اليوزر
export default function Avatar({ name, size = 40 }) {
  return (
    <span className="avatar" style={{ width: size, height: size, fontSize: Math.round(size * 0.38) }} aria-hidden="true">
      {getInitials(name)}
    </span>
  );
}
