import './Spinner.css';
//حلقة التحميل
export default function Spinner({ size = 20 }) {
  return <span className="spinner" style={{ width: size, height: size }} role="progressbar" aria-label="Loading" />;
}
