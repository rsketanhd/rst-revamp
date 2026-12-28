import { Logo } from 'sparxs-ui'
import { cn } from '../../lib/cn'

export type BrandLogoProps = {
  className?: string
  /** Optional extra classes on the SparXs logo */
  imgClassName?: string
}

export function BrandLogo({
  className,
  imgClassName,
}: BrandLogoProps) {
  return (
    <div className={cn('inline-flex items-center justify-center', className)}>
      <Logo height={28} className={imgClassName} />
    </div>
  )
}
