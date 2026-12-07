import {defineField, defineType} from 'sanity'

export const publicationOrder = defineType({
  name: 'publicationOrder',
  title: 'Publication Orders',
  type: 'document',
  fields: [
    defineField({name: 'reference', title: 'Paystack Reference', type: 'string', readOnly: true}),
    defineField({name: 'publication', title: 'Publication', type: 'string', readOnly: true}),
    defineField({name: 'quantity', title: 'Quantity', type: 'number', readOnly: true}),
    defineField({name: 'amount', title: 'Amount Paid (NGN)', type: 'number', readOnly: true}),
    defineField({name: 'currency', title: 'Currency', type: 'string', readOnly: true}),
    defineField({name: 'customerName', title: 'Customer Name', type: 'string', readOnly: true}),
    defineField({name: 'customerEmail', title: 'Customer Email', type: 'string', readOnly: true}),
    defineField({name: 'customerPhone', title: 'Customer Phone', type: 'string', readOnly: true}),
    defineField({name: 'deliveryCountry', title: 'Delivery Country', type: 'string', readOnly: true}),
    defineField({name: 'deliveryState', title: 'Delivery State', type: 'string', readOnly: true}),
    defineField({name: 'deliveryCity', title: 'Delivery City', type: 'string', readOnly: true}),
    defineField({name: 'deliveryAddress', title: 'Delivery Address', type: 'text', readOnly: true}),
    defineField({name: 'deliveryNotes', title: 'Delivery Instructions', type: 'text', readOnly: true}),
    defineField({name: 'courier', title: 'Courier', type: 'string', readOnly: true}),
    defineField({name: 'courierFeeStatus', title: 'Courier Fee Status', type: 'string', readOnly: true}),
    defineField({name: 'courierFeePayer', title: 'Courier Fee Payer', type: 'string', readOnly: true}),
    defineField({name: 'courierPaymentStatus', title: 'Courier Payment Status', type: 'string', readOnly: true}),
    defineField({name: 'orderStatus', title: 'Order Status', type: 'string', readOnly: true}),
    defineField({name: 'emailStatus', title: 'Email Status', type: 'string', readOnly: true}),
    defineField({name: 'createdAt', title: 'Created At', type: 'datetime', readOnly: true}),
  ],
  preview: {
    select: {title: 'customerName', subtitle: 'reference'},
    prepare({title, subtitle}) {
      return {title: title || 'Publication order', subtitle}
    },
  },
})
