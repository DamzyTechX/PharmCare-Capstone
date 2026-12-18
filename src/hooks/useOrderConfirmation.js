import { createElement, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { medicines } from '../data/mockData.js'
import { QuickOrderConfirmationModal } from '../components/UI.jsx'
import { createBuyNowPayload, customerProfileToDelivery, savePendingOrder } from '../utils/checkout.js'
import { getCustomerProfile } from '../services/mockApi.js'

export default function useOrderConfirmation() {
  const navigate = useNavigate()
  const location = useLocation()
  const [selection, setSelection] = useState(null)
  const delivery = customerProfileToDelivery(getCustomerProfile())

  function requestOrder(medicine, offer) {
    const catalogMedicine = medicines.find((item) => item.id === medicine.id)
    setSelection({
      medicine: {
        ...catalogMedicine,
        ...medicine,
        image: medicine.image || catalogMedicine?.image || medicine.name?.slice(0, 1) || 'Rx',
      },
      offer,
    })
  }

  function confirmOrder() {
    if (!selection) return
    const { medicine, offer } = selection
    const pendingOrder = createPendingOrder(medicine, offer)
    setSelection(null)
    navigate('/payment', { state: pendingOrder })
  }

  function createPendingOrder(medicine, offer) {
    return savePendingOrder({
      items: [createBuyNowPayload(medicine, offer)],
      delivery,
      fromCart: false,
      returnTo: `${location.pathname}${location.search}`,
    })
  }

  function editDeliveryAddress() {
    if (!selection) return
    const pendingOrder = createPendingOrder(selection.medicine, selection.offer)
    setSelection(null)
    navigate('/profile', { state: { pendingOrder } })
  }

  return {
    requestOrder,
    confirmationModal: createElement(QuickOrderConfirmationModal, {
      selection,
      delivery,
      onCancel: () => setSelection(null),
      onEditAddress: editDeliveryAddress,
      onConfirm: confirmOrder,
    }),
  }
}
