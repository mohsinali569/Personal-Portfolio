"use client";

/** Opens the browser's print dialog, where visitors can also choose "Save as PDF". */
export default function PrintButton() {
  return (
    <button type="button" className="btn btn-primary" onClick={() => window.print()}>
      Print / Save as PDF
    </button>
  );
}
