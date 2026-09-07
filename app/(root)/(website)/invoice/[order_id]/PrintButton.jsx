'use client'
import { LuDownload } from 'react-icons/lu'

export default function PrintButton() {
    return (
        <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 bg-black text-white text-sm font-semibold px-5 py-2.5 rounded-lg hover:bg-black/90 transition-colors"
        >
            <LuDownload size={15} />
            Download / Print invoice
        </button>
    )
}
