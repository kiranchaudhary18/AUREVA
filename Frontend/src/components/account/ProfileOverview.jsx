import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Heart, MapPin, Package, Pencil, ShoppingBag, User } from 'lucide-react'
import { formatINR } from '../../utils/formatCurrency'
import { ProfileForm } from './ProfileForm'

export function ProfileOverview({
  user,
  onUpdateProfile,
  totalOrders,
  wishlistCount,
  addressCount,
  recentOrder,
  onNavigateTab,
}) {
  const [isEditing, setIsEditing] = useState(false)

  const summaryCards = [
    {
      label: 'Total Orders',
      value: String(totalOrders),
      sub: totalOrders === 1 ? 'Demo order recorded' : 'Demo orders recorded',
      icon: Package,
      onClick: () => onNavigateTab('orders'),
    },
    {
      label: 'Wishlist Items',
      value: String(wishlistCount),
      sub: 'Saved for later',
      icon: Heart,
      onClick: () => onNavigateTab('wishlist'),
    },
    {
      label: 'Saved Addresses',
      value: String(addressCount),
      sub: 'In your address book',
      icon: MapPin,
      onClick: () => onNavigateTab('addresses'),
    },
    {
      label: 'Recent Order',
      value: recentOrder ? formatINR(recentOrder.total) : '—',
      sub: recentOrder ? recentOrder.reference : 'No orders yet',
      icon: ShoppingBag,
      onClick: () => onNavigateTab('orders'),
    },
  ]

  const handleSave = (payload) => {
    onUpdateProfile(payload)
    setIsEditing(false)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-8"
    >
      {/* Dynamic Summary Cards */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {summaryCards.map((card) => {
          const Icon = card.icon
          return (
            <button
              key={card.label}
              type="button"
              onClick={card.onClick}
              className="group cursor-pointer border border-charcoal/12 bg-beige/30 p-5 text-left transition-colors duration-300 hover:border-walnut hover:bg-beige/55"
            >
              <div className="flex items-center justify-between">
                <p className="font-sans text-[10px] font-medium uppercase tracking-[0.2em] text-walnut">
                  {card.label}
                </p>
                <Icon
                  className="h-4 w-4 text-deep-walnut/75 transition-transform duration-300 group-hover:scale-110"
                  strokeWidth={1.4}
                />
              </div>
              <p className="mt-3 font-serif text-[1.95rem] font-normal leading-none text-charcoal sm:text-[2.15rem]">
                {card.value}
              </p>
              <p className="mt-2 truncate font-sans text-[11.5px] text-charcoal/62">
                {card.sub}
              </p>
            </button>
          )
        })}
      </div>

      {/* Profile Card */}
      <div className="border border-charcoal/12 bg-beige/20 p-6 sm:p-9">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-charcoal/12 pb-6">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden border border-walnut/35 bg-cream text-deep-walnut">
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.fullName}
                  className="h-full w-full object-cover"
                />
              ) : (
                <User className="h-7 w-7" strokeWidth={1.25} />
              )}
            </div>
            <div>
              <h2 className="font-serif text-[1.85rem] font-normal leading-tight text-charcoal">
                {user?.fullName}
              </h2>
              <p className="mt-0.5 font-sans text-[12.5px] text-charcoal/65">
                {user?.email}
              </p>
            </div>
          </div>

          {!isEditing && (
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="inline-flex cursor-pointer items-center gap-2 border border-charcoal/25 bg-cream px-5 py-2.5 font-sans text-[10.5px] font-medium uppercase tracking-[0.2em] text-charcoal transition-colors hover:border-charcoal hover:bg-charcoal hover:text-cream"
            >
              <Pencil className="h-3.5 w-3.5" strokeWidth={1.45} />
              <span>Edit Profile</span>
            </button>
          )}
        </div>

        <div className="mt-7">
          {isEditing ? (
            <ProfileForm
              user={user}
              onSave={handleSave}
              onCancel={() => setIsEditing(false)}
            />
          ) : (
            <dl className="grid grid-cols-1 gap-x-10 gap-y-6 sm:grid-cols-2">
              <div className="border-b border-charcoal/10 pb-4">
                <dt className="font-sans text-[10.5px] uppercase tracking-[0.2em] text-walnut">
                  Full Name
                </dt>
                <dd className="mt-1.5 font-serif text-xl text-charcoal">
                  {user?.fullName}
                </dd>
              </div>
              <div className="border-b border-charcoal/10 pb-4">
                <dt className="font-sans text-[10.5px] uppercase tracking-[0.2em] text-walnut">
                  Email Address
                </dt>
                <dd className="mt-1.5 font-sans text-[14px] text-charcoal">
                  {user?.email}
                </dd>
              </div>
              <div className="border-b border-charcoal/10 pb-4">
                <dt className="font-sans text-[10.5px] uppercase tracking-[0.2em] text-walnut">
                  Mobile Number
                </dt>
                <dd className="mt-1.5 font-sans text-[14px] text-charcoal">
                  {user?.phone || 'Not provided'}
                </dd>
              </div>
              <div className="border-b border-charcoal/10 pb-4">
                <dt className="font-sans text-[10.5px] uppercase tracking-[0.2em] text-walnut">
                  Member Since
                </dt>
                <dd className="mt-1.5 font-sans text-[14px] text-charcoal">
                  {user?.createdAt || 'Recent'}
                </dd>
              </div>
            </dl>
          )}
        </div>

        {/* Quick Link to Most Recent Order */}
        {!isEditing && recentOrder && (
          <div className="mt-8 flex flex-col justify-between gap-4 border border-charcoal/10 bg-cream p-5 sm:flex-row sm:items-center">
            <div>
              <p className="font-sans text-[10px] uppercase tracking-[0.2em] text-walnut">
                Latest Demo Order &bull; {recentOrder.status}
              </p>
              <p className="mt-1 font-serif text-xl text-charcoal">
                {recentOrder.reference} &mdash; {formatINR(recentOrder.total)}
              </p>
            </div>
            <Link
              to={`/account/orders/${encodeURIComponent(recentOrder.reference)}`}
              className="inline-flex w-fit items-center justify-center border border-charcoal px-5 py-2.5 font-sans text-[10.5px] font-medium uppercase tracking-[0.18em] text-charcoal transition-colors hover:bg-charcoal hover:text-cream"
            >
              View Order
            </Link>
          </div>
        )}
      </div>
    </motion.div>
  )
}
