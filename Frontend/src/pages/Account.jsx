import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { MapPin, Plus, X } from 'lucide-react'
import { AccountSettings } from '../components/account/AccountSettings'
import { AccountSidebar } from '../components/account/AccountSidebar'
import { AddressCard } from '../components/account/AddressCard'
import { AccountAddressModal } from '../components/account/AddressForm'
import { OrderList } from '../components/account/OrderList'
import { ProfileOverview } from '../components/account/ProfileOverview'
import { WishlistGrid } from '../components/account/WishlistGrid'
import { Container } from '../components/common/Container'
import { ALL_PRODUCTS } from '../data/products'
import { useAuth } from '../hooks/useAuth'
import { useStore } from '../hooks/useStore'
import { fetchAccountOverview } from '../services/accountService'
import {
  createAddress,
  deleteAddress,
  fetchAddresses,
  setDefaultAddress,
  updateAddress,
} from '../services/addressService'
import { extractApiError } from '../services/api'
import { fetchOrders } from '../services/orderService'
import {
  loadAddresses,
  loadOrders,
  saveAddresses,
} from '../utils/accountStorage'
import {
  isMongoObjectId,
  normalizeAddress,
  normalizeOrder,
  normalizeProduct,
  toBackendAddressPayload,
} from '../utils/apiAdapters'

const VALID_TABS = new Set(['profile', 'orders', 'addresses', 'wishlist', 'settings'])

export function Account() {
  const { user, logout, updateProfile } = useAuth()
  const {
    wishlistIds,
    backendWishlistItems,
    toggleWishlist,
    moveWishlistToCart,
    showToast,
  } = useStore()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()

  const initialTab = VALID_TABS.has(searchParams.get('tab'))
    ? searchParams.get('tab')
    : 'profile'

  const [activeTab, setActiveTab] = useState(initialTab)
  const [overviewStats, setOverviewStats] = useState(null)
  const [orders, setOrders] = useState(loadOrders)
  const [addresses, setAddresses] = useState(loadAddresses)
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false)
  const [editingAddress, setEditingAddress] = useState(null)
  const [pendingDeleteAddress, setPendingDeleteAddress] = useState(null)

  const refreshAccountData = useCallback(async (signal) => {
    const [overviewRes, ordersRes, addrRes] = await Promise.allSettled([
      fetchAccountOverview(signal ? { signal } : undefined),
      fetchOrders({ page: 1, limit: 20 }, signal ? { signal } : undefined),
      fetchAddresses(signal ? { signal } : undefined),
    ])

    if (overviewRes.status === 'fulfilled' && overviewRes.value?.data?.stats) {
      setOverviewStats(overviewRes.value.data.stats)
    }

    if (ordersRes.status === 'fulfilled' && Array.isArray(ordersRes.value?.data?.orders)) {
      setOrders(ordersRes.value.data.orders.map(normalizeOrder).filter(Boolean))
    }

    if (addrRes.status === 'fulfilled' && Array.isArray(addrRes.value?.data?.addresses)) {
      const normalized = addrRes.value.data.addresses
        .map(normalizeAddress)
        .filter(Boolean)
      setAddresses(normalized)
      saveAddresses(normalized)
    }
  }, [])

  useEffect(() => {
    const tabParam = searchParams.get('tab')
    if (tabParam && VALID_TABS.has(tabParam)) {
      setActiveTab(tabParam)
    }
  }, [searchParams])

  useEffect(() => {
    const controller = new AbortController()
    refreshAccountData(controller.signal)
    return () => controller.abort()
  }, [refreshAccountData])

  const wishlistedProducts = useMemo(() => {
    if (Array.isArray(backendWishlistItems) && backendWishlistItems.length > 0) {
      return backendWishlistItems
        .map((item) =>
          normalizeProduct({
            id: item.productId,
            slug: item.slug,
            name: item.name,
            thumbnail: item.thumbnail,
            images: item.images,
            price: item.price,
            compareAtPrice: item.compareAtPrice,
            category: item.category,
            inStock: item.inStock,
            stock: item.stock,
          }),
        )
        .filter(Boolean)
    }
    return ALL_PRODUCTS.filter((product) => wishlistIds.includes(product.id))
  }, [backendWishlistItems, wishlistIds])

  const handleSelectTab = (key) => {
    setActiveTab(key)
    setSearchParams(key === 'profile' ? {} : { tab: key }, { replace: true })
  }

  const handleLogout = async () => {
    await logout()
    navigate('/')
  }

  const handleOpenAddAddress = () => {
    setEditingAddress(null)
    setIsAddressModalOpen(true)
  }

  const handleOpenEditAddress = (address) => {
    setEditingAddress(address)
    setIsAddressModalOpen(true)
  }

  const handleSaveAddress = async (addressData) => {
    const isExistingBackend =
      addressData.id && isMongoObjectId(String(addressData.id))
    const payload = toBackendAddressPayload(addressData)

    try {
      if (isExistingBackend) {
        await updateAddress(addressData.id, payload)
        showToast('Address updated')
      } else {
        await createAddress(payload)
        showToast('Address added to address book')
      }
      await refreshAccountData()
      setIsAddressModalOpen(false)
      setEditingAddress(null)
    } catch (err) {
      showToast(extractApiError(err, 'Unable to save address.'))
    }
  }

  const handleSetDefaultAddress = async (addressId) => {
    try {
      if (isMongoObjectId(String(addressId))) {
        await setDefaultAddress(addressId)
        await refreshAccountData()
      } else {
        const nextList = addresses.map((a) => ({
          ...a,
          isDefault: a.id === addressId,
        }))
        setAddresses(saveAddresses(nextList))
      }
      showToast('Default delivery address updated')
    } catch (err) {
      showToast(extractApiError(err, 'Unable to update default address.'))
    }
  }

  const handleConfirmDeleteAddress = async () => {
    if (!pendingDeleteAddress) return
    try {
      if (isMongoObjectId(String(pendingDeleteAddress.id))) {
        await deleteAddress(pendingDeleteAddress.id)
        await refreshAccountData()
      } else {
        const nextList = addresses.filter((a) => a.id !== pendingDeleteAddress.id)
        setAddresses(saveAddresses(nextList))
      }
      setPendingDeleteAddress(null)
      showToast('Address removed')
    } catch (err) {
      showToast(extractApiError(err, 'Unable to delete address.'))
    }
  }

  const totalOrdersCount = overviewStats?.totalOrders ?? orders.length
  const totalAddressesCount = overviewStats?.savedAddressCount ?? addresses.length
  const totalWishlistCount = overviewStats?.wishlistCount ?? wishlistedProducts.length
  const recentOrder = orders[0] || null

  return (
    <div className="bg-cream py-12 sm:py-16 lg:py-20">
      <Container>
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="border-b border-charcoal/12 pb-8"
        >
          <p className="font-sans text-[11px] font-medium uppercase tracking-[0.26em] text-walnut">
            Client Dashboard
          </p>
          <h1 className="mt-2 font-serif text-[2.45rem] font-normal leading-tight text-charcoal sm:text-[3.1rem]">
            My Account
          </h1>
          <p className="mt-2 font-sans text-[14.5px] text-charcoal/74">
            Welcome back,{' '}
            <span className="font-medium text-charcoal">{user?.fullName}</span>
          </p>
        </motion.div>

        {/* Sidebar + Main Content */}
        <div className="mt-10 flex flex-col gap-8 lg:flex-row lg:gap-12">
          <AccountSidebar
            activeTab={activeTab}
            onSelectTab={handleSelectTab}
            onLogout={handleLogout}
            counts={{
              orders: totalOrdersCount,
              addresses: totalAddressesCount,
              wishlist: totalWishlistCount,
            }}
          />

          <div className="min-w-0 flex-1">
            <AnimatePresence mode="wait">
              {activeTab === 'profile' && (
                <ProfileOverview
                  key="profile"
                  user={user}
                  onUpdateProfile={updateProfile}
                  totalOrders={totalOrdersCount}
                  wishlistCount={totalWishlistCount}
                  addressCount={totalAddressesCount}
                  recentOrder={recentOrder}
                  onNavigateTab={handleSelectTab}
                />
              )}

              {activeTab === 'orders' && (
                <OrderList key="orders" orders={orders} />
              )}

              {activeTab === 'addresses' && (
                <motion.div
                  key="addresses"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="border border-charcoal/12 bg-beige/20 p-6 sm:p-9"
                >
                  <div className="flex flex-col gap-4 border-b border-charcoal/12 pb-6 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                      <p className="font-sans text-[10.5px] font-medium uppercase tracking-[0.22em] text-walnut">
                        Address Book
                      </p>
                      <h2 className="mt-1 font-serif text-[1.95rem] font-normal text-charcoal">
                        My Addresses ({addresses.length})
                      </h2>
                    </div>

                    <button
                      type="button"
                      onClick={handleOpenAddAddress}
                      className="inline-flex w-fit cursor-pointer items-center gap-2 bg-charcoal px-5 py-2.5 font-sans text-[10.5px] font-medium uppercase tracking-[0.2em] text-cream transition-colors hover:bg-deep-walnut"
                    >
                      <Plus className="h-3.5 w-3.5" strokeWidth={1.6} />
                      <span>Add New Address</span>
                    </button>
                  </div>

                  {addresses.length === 0 ? (
                    <div className="flex flex-col items-center py-16 text-center">
                      <div className="flex h-14 w-14 items-center justify-center border border-walnut/35 bg-cream text-deep-walnut">
                        <MapPin className="h-6 w-6" strokeWidth={1.25} />
                      </div>
                      <h3 className="mt-5 font-serif text-2xl font-normal text-charcoal">
                        No saved addresses yet.
                      </h3>
                      <p className="mt-2 max-w-sm font-sans text-[13.5px] text-charcoal/68">
                        Save a delivery address for faster checkout across
                        future orders.
                      </p>
                      <button
                        type="button"
                        onClick={handleOpenAddAddress}
                        className="mt-7 inline-flex cursor-pointer items-center gap-2 bg-charcoal px-7 py-3 font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-cream transition-colors hover:bg-deep-walnut"
                      >
                        <Plus className="h-3.5 w-3.5" strokeWidth={1.6} />
                        <span>Add Address</span>
                      </button>
                    </div>
                  ) : (
                    <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-2">
                      <AnimatePresence mode="popLayout">
                        {addresses.map((address) => (
                          <AddressCard
                            key={address.id}
                            address={address}
                            onEdit={handleOpenEditAddress}
                            onDelete={setPendingDeleteAddress}
                            onSetDefault={handleSetDefaultAddress}
                          />
                        ))}
                      </AnimatePresence>
                    </div>
                  )}
                </motion.div>
              )}

              {activeTab === 'wishlist' && (
                <WishlistGrid
                  key="wishlist"
                  products={wishlistedProducts}
                  onAddToCart={moveWishlistToCart}
                  onRemove={toggleWishlist}
                />
              )}

              {activeTab === 'settings' && (
                <AccountSettings
                  key="settings"
                  user={user}
                  onLogout={handleLogout}
                  onNotify={showToast}
                />
              )}
            </AnimatePresence>
          </div>
        </div>
      </Container>

      {/* Add / Edit Address Modal */}
      <AccountAddressModal
        isOpen={isAddressModalOpen}
        initialAddress={editingAddress}
        onClose={() => {
          setIsAddressModalOpen(false)
          setEditingAddress(null)
        }}
        onSave={handleSaveAddress}
      />

      {/* Delete Address Confirmation Dialog */}
      <AnimatePresence>
        {pendingDeleteAddress && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-address-title"
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <motion.button
              type="button"
              aria-label="Cancel deletion"
              onClick={() => setPendingDeleteAddress(null)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-charcoal/50"
            />
            <motion.div
              initial={{ opacity: 0, y: 14, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.98 }}
              className="relative z-10 w-full max-w-md border border-charcoal/15 bg-cream p-7 shadow-[0_20px_56px_rgba(41,37,31,0.22)]"
            >
              <button
                type="button"
                onClick={() => setPendingDeleteAddress(null)}
                aria-label="Close"
                className="absolute right-4 top-4 inline-flex h-8 w-8 cursor-pointer items-center justify-center text-charcoal/60 hover:text-charcoal"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
              <p className="font-sans text-[10px] uppercase tracking-[0.22em] text-walnut">
                Confirm Removal
              </p>
              <h3
                id="delete-address-title"
                className="mt-2 font-serif text-[1.75rem] font-normal text-charcoal"
              >
                Delete Address?
              </h3>
              <p className="mt-3 font-sans text-[13.5px] leading-relaxed text-charcoal/74">
                Remove the saved address for{' '}
                <span className="font-medium text-charcoal">
                  {pendingDeleteAddress.fullName}
                </span>{' '}
                in {pendingDeleteAddress.city}?
              </p>
              <div className="mt-7 flex gap-3">
                <button
                  type="button"
                  onClick={handleConfirmDeleteAddress}
                  className="flex-1 cursor-pointer bg-charcoal px-5 py-2.5 font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-cream transition-colors hover:bg-deep-walnut"
                >
                  Delete
                </button>
                <button
                  type="button"
                  onClick={() => setPendingDeleteAddress(null)}
                  className="flex-1 cursor-pointer border border-charcoal/25 px-5 py-2.5 font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-charcoal transition-colors hover:border-charcoal"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
