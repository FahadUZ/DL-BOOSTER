import DownloadForm from "../DownloadForm";

export default function DownloadFormExample() {
  return (
    <DownloadForm
      onStart={(url, parts) => console.log(`Download started: ${url} with ${parts} parts`)}
    />
  );
}
