import ReactMarkdown from 'react-markdown';

// Renders AI-generated Markdown (bold, headings, lists) as real HTML
// instead of showing raw ** / # / - characters.
export default function Markdown({ children, className = '' }) {
  return (
    <div className={`md ${className}`.trim()}>
      <ReactMarkdown>{children || ''}</ReactMarkdown>
    </div>
  );
}

// For short, single-line strings shown in tight spots (chips, list items),
// just strip the Markdown syntax rather than rendering block elements.
export function stripMd(input = '') {
  return String(input)
    .replace(/\*\*(.*?)\*\*/g, '$1') // bold
    .replace(/__(.*?)__/g, '$1') // bold
    .replace(/\*(.*?)\*/g, '$1') // italic
    .replace(/`([^`]*)`/g, '$1') // inline code
    .replace(/^#{1,6}\s+/gm, '') // headings
    .replace(/^\s*[-*+]\s+/gm, '') // bullet markers
    .trim();
}
