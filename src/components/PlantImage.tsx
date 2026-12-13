import PlantSketch from './PlantSketch'
import { usePhotoUrl } from '../lib/usePhotoUrl'

type Props = { photo?: Blob; className?: string; iconSize?: number; alt?: string }

/** The signature arched plant image: the user's photo, or a sketched potted plant when there is none. */
export default function PlantImage({ photo, className = '', iconSize = 28, alt = '' }: Props) {
  const url = usePhotoUrl(photo)
  return (
    <div className={`arch plant-image ${className}`}>
      {url ? <img src={url} alt={alt} /> : <PlantSketch size={Math.round(iconSize * 1.6)} />}
    </div>
  )
}
