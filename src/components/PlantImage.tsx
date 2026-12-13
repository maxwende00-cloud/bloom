import HangingPlant from './HangingPlant'
import { usePhotoUrl } from '../lib/usePhotoUrl'

type Props = { photo?: Blob; className?: string; iconSize?: number; alt?: string }

/** The signature arched plant image: the user's photo, or a hanging plant illustration when there is none. */
export default function PlantImage({ photo, className = '', alt = '' }: Props) {
  const url = usePhotoUrl(photo)
  return (
    <div className={`arch plant-image ${className}`}>
      {url ? <img src={url} alt={alt} /> : <HangingPlant />}
    </div>
  )
}
