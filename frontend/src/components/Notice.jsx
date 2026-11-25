export default function Notice({ msg }) {
  if (!msg) return null;
  return <p className={`notice ${msg.type}`} role="status">{msg.text}</p>;
}
