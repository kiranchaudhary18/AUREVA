import completeHomeImg from '../../../assets/images/explore-home-promo.jpg'
import homeOfficeImg from '../../../assets/images/cat-office.jpg'
import livingRoomImg from '../../../assets/images/inspiration-living.jpg'
import bedroomImg from '../../../assets/images/inspiration-bedroom.jpg'
import diningRoomImg from '../../../assets/images/inspiration-dining.jpg'

export const EXPERIENCE_IMAGE_MAP = Object.freeze({
  'complete-home': completeHomeImg,
  'home-office': homeOfficeImg,
  'living-room': livingRoomImg,
  bedroom: bedroomImg,
  'dining-room': diningRoomImg,
  // Legacy keys kept for safe backward compatibility
  'dream-home': completeHomeImg,
})

export const ROOM_COLLAGE_IMAGES = Object.freeze([
  { src: livingRoomImg, label: 'Living Room' },
  { src: bedroomImg, label: 'Bedroom' },
  { src: diningRoomImg, label: 'Dining Room' },
  { src: homeOfficeImg, label: 'Home Office' },
])
