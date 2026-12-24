import { FREE_SHIPPING_THRESHOLD } from '../../data/coupons'
import { getDeliveryChargeRows } from '../../data/shippingInfo'
import { formatINR } from '../../utils/formatCurrency'
import { AnimatedSection } from '../common/AnimatedSection'
import { Container } from '../common/Container'
import { SectionHeading } from '../common/SectionHeading'

export function DeliveryCharges() {
  const rows = getDeliveryChargeRows()
  const thresholdLabel = formatINR(FREE_SHIPPING_THRESHOLD)

  return (
    <section className="bg-cream py-20 sm:py-24 lg:py-28">
      <Container>
        <div className="mx-auto max-w-5xl">
          <SectionHeading
            eyebrow="Rates & Estimates"
            title="Delivery Charges & Timelines"
            description="Current delivery methods and fee rules match our checkout configuration. Applicable charges are calculated automatically from your order subtotal."
            align="center"
          />

          <AnimatedSection delay={0.1} className="mt-12 lg:mt-14">
            {/* Desktop & tablet table */}
            <div className="hidden overflow-x-auto border border-charcoal/12 bg-cream sm:block">
              <table className="w-full min-w-[600px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-charcoal/12 bg-beige/45">
                    <th className="px-7 py-4 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-deep-walnut">
                      Delivery Type
                    </th>
                    <th className="px-7 py-4 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-deep-walnut">
                      Estimated Time
                    </th>
                    <th className="px-7 py-4 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-deep-walnut">
                      Delivery Charges
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-charcoal/10">
                  {rows.map((row) => (
                    <tr
                      key={row.id}
                      className="transition-colors hover:bg-beige/20"
                    >
                      <td className="px-7 py-6 align-top">
                        <p className="font-serif text-[1.45rem] font-normal text-charcoal">
                          {row.type}
                        </p>
                        <p className="mt-1.5 max-w-xs font-sans text-[13px] leading-relaxed text-charcoal/68">
                          {row.description}
                        </p>
                      </td>
                      <td className="px-7 py-6 align-top font-sans text-[14px] leading-relaxed text-charcoal/82">
                        {row.estimatedTime}
                      </td>
                      <td className="px-7 py-6 align-top">
                        <p className="font-sans text-[14px] font-medium text-charcoal">
                          {row.chargesSummary}
                        </p>
                        <p className="mt-1 font-sans text-[13px] leading-relaxed text-charcoal/68">
                          {row.chargesDetail}
                        </p>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile stacked cards */}
            <div className="space-y-4 sm:hidden">
              {rows.map((row) => (
                <article
                  key={row.id}
                  className="border border-charcoal/12 bg-cream p-6"
                >
                  <p className="font-sans text-[10.5px] font-medium uppercase tracking-[0.22em] text-walnut">
                    Delivery Type
                  </p>
                  <h3 className="mt-1 font-serif text-[1.5rem] font-normal text-charcoal">
                    {row.type}
                  </h3>
                  <p className="mt-2 font-sans text-[13.5px] leading-relaxed text-charcoal/70">
                    {row.description}
                  </p>

                  <dl className="mt-5 space-y-3 border-t border-charcoal/10 pt-4">
                    <div>
                      <dt className="font-sans text-[10.5px] font-medium uppercase tracking-[0.2em] text-walnut">
                        Estimated Time
                      </dt>
                      <dd className="mt-1 font-sans text-[14px] text-charcoal/84">
                        {row.estimatedTime}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-sans text-[10.5px] font-medium uppercase tracking-[0.2em] text-walnut">
                        Delivery Charges
                      </dt>
                      <dd className="mt-1 font-sans text-[14px] font-medium text-charcoal">
                        {row.chargesSummary}
                      </dd>
                      <dd className="mt-0.5 font-sans text-[13px] text-charcoal/68">
                        {row.chargesDetail}
                      </dd>
                    </div>
                  </dl>
                </article>
              ))}
            </div>

            <div className="mt-6 border border-charcoal/10 bg-beige/30 px-6 py-4 text-center sm:px-8">
              <p className="font-sans text-[13px] leading-relaxed text-charcoal/74">
                The final applicable delivery charge—including complimentary
                Standard Delivery on orders of {thresholdLabel} or above—is
                always calculated and shown during checkout before order
                confirmation. All timelines above are estimates, not guaranteed
                delivery dates.
              </p>
            </div>
          </AnimatedSection>
        </div>
      </Container>
    </section>
  )
}
