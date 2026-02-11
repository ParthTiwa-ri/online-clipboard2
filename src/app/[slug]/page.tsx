"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

export default function ClipboardRoom() {
  const { slug } = useParams();
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);

  // Fetch clipboard content on initial load
  useEffect(() => {
    fetchContent();
  }, [slug]);

  async function fetchContent() {
    setLoading(true);
    try {
      const res = await fetch(`/api/${slug}`);
      const data = await res.json();
      setContent(data.content || "");
    } catch (error) {
      console.error("Failed to fetch content:", error);
    } finally {
      setLoading(false);
    }
  }

  async function saveContent() {
    setSaving(true);
    try {
      await fetch(`/api/${slug}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });
      setLastSaved(new Date());
    } catch (error) {
      console.error("Failed to save content:", error);
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="flex flex-col h-screen bg-gray-50">
      <div className="flex items-center justify-between px-4 py-3 bg-white border-b shadow-sm">
        <h1 className="text-lg font-semibold text-gray-700">/{slug}</h1>
        <div className="flex items-center gap-3">
          {lastSaved && (
            <div className="text-sm text-gray-500">
              Saved at {lastSaved.toLocaleTimeString()}
            </div>
          )}
          <button
            onClick={fetchContent}
            disabled={loading}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors disabled:opacity-50"
          >
            {loading ? "Loading..." : "Reload"}
          </button>
          <button
            onClick={saveContent}
            disabled={saving}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
      </div>
      {loading ? (
        <div className="flex items-center justify-center flex-1">
          <div className="text-gray-500">Loading...</div>
        </div>
      ) : (
        <textarea
          className="flex-1 w-full p-4 text-base resize-none focus:outline-none bg-white"
          value={content}
          onChange={e => setContent(e.target.value)}
          placeholder="Type or paste text here..."
          autoFocus
        />
      )}
    </main>
  );
}
