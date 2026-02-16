"use client";

import { useState } from "react";
import axios from "axios";

export default function Home() {
  const [url, setUrl] = useState("");
  const [qualities, setQualities] = useState<number[]>([]);
  const [title, setTitle] = useState("");
  const [selectedQuality, setSelectedQuality] = useState<number | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [loading, setloading] = useState(false);

  const fetchVideoInfo = async () => {
    setloading(true);
    const res = await axios.post("http://localhost:3001/find_quality", { url });
    setloading(false);
    const { qualities, title } = res.data;

    setQualities(qualities);
    setTitle(title);
    setSelectedQuality(qualities[0]);
  };

  const handleDownload = async () => {
    try {
      const resp = await axios.post("http://localhost:3001/download_video", {
        url,
        height: selectedQuality,
      });

      const data = resp.data;
      console.log(data);
      if (!data.fileName) throw new Error("Download failed");

      // Trigger browser download
      const link = document.createElement("a");
      link.href = `http://localhost:3001/download/${data.fileName}`;
      link.download = data.fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      alert("Error downloading video.");
      console.error(err);
    } finally {
    }
  };

  return (
    <main className="max-w-xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">🎥 YouTube Downloader</h1>

      <input
        type="text"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        placeholder="Paste YouTube URL"
        className="w-full border p-2 mb-4"
      />

      <button
        onClick={fetchVideoInfo}
        className="bg-blue-500 text-white px-4 py-2 rounded mb-4 cursor-pointer"
      >
        {loading ? "loading.." : "Get Info"}
      </button>

      {title && (
        <>
          <h2 className="text-lg font-medium mb-2">{title}</h2>
          <select
            value={selectedQuality || ""}
            onChange={(e) => setSelectedQuality(Number(e.target.value))}
            className="w-full border p-2 mb-4"
          >
            {qualities.map((q) => (
              <option key={q} value={q} className="text-black">
                {q}p
              </option>
            ))}
          </select>

          <button
            onClick={handleDownload}
            className="bg-green-600 text-white px-4 py-2 rounded cursor-pointer"
            disabled={downloading}
          >
            {downloading ? "Downloading..." : "Download"}
          </button>
        </>
      )}
    </main>
  );
}
