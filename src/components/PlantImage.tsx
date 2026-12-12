import { DoodleLeaf } from './Doodle'
import { usePhotoUrl } from '../lib/usePhotoUrl'

type Props = { photo?: Blob; className?: string; iconSize?: number; alt?: string }

/** The signature arched plant image: the user's photo, or a leaf on sage when there is none. */
export default function PlantImage({ photo, className = '', iconSize = 28, alt = '' }: Props) {
  const url = usePhotoUrl(photo)
  return (
    <div className={`arch plant-image ${className}`}>
      {url ? <img src={url} alt={alt} /> : <DoodleLeaf size={iconSize} strokeWidth={1.75} aria-hidden="true" />}
    </div>
  )
}
