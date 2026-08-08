export default function LoadingSpinner({ size = "md", page = false }) {
  if (page) {
    return (
      <div className="spinner-page">
        <div className={`spinner ${size === "lg" ? "spinner-lg" : ""}`} />
      </div>
    );
  }
  return <div className={`spinner ${size === "lg" ? "spinner-lg" : ""}`} />;
}