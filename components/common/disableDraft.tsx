"use client";

export default function DisableDraft() {
  const onClick = async () => {
    const response = await fetch("/api/draft-mode/disable", {
      method: "GET",
    });
    if (response.ok) {
      window.location.reload();
    }
  };
  return (
    <button
      className="fixed right-5 bottom-5 z-50 cursor-pointer rounded-2xl bg-red-600 px-4 py-2 font-medium text-white transition-all duration-300 hover:bg-red-700"
      onClick={onClick}
    >
      Disable Draft
    </button>
  );
}
