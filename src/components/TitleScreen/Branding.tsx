/**
 * Branding Component
 * CoEngineers logo and link to coengineers.ai
 */

export function Branding() {
  return (
    <div className="text-center">
      <a
        href="https://coengineers.ai"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg
          bg-gradient-to-r from-brand-orange/20 to-brand-purple/20
          hover:from-brand-orange/30 hover:to-brand-purple/30
          border border-brand-orange/30 hover:border-brand-orange/50
          transition-all duration-200
          group"
        aria-label="Visit CoEngineers.ai website"
      >
        {/* Logo placeholder - would use actual logo image */}
        <span className="text-2xl" role="img" aria-hidden="true">
          🚀
        </span>
        <span className="font-pixel text-[10px] md:text-xs text-white group-hover:text-brand-orange transition-colors">
          CoEngineers.ai
        </span>
      </a>
      <p className="mt-2 font-pixel text-[8px] text-gray-500">
        Join the community
      </p>
    </div>
  )
}
