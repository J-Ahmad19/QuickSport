import { motion } from 'framer-motion'

type Props = {
  eyebrow: string
  title: string
  description?: string
  align?: 'center' | 'left'
}

export default function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'center',
}: Props) {
  const alignment = align === 'center' ? 'mx-auto text-center' : 'text-left'

  return (
    <div className={`max-w-2xl ${alignment}`}>
      <motion.span
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.5 }}
        className="inline-block rounded-full bg-court-50 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-court-700"
      >
        {eyebrow}
      </motion.span>
      <motion.h2
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.6, delay: 0.08 }}
        className="mt-4 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl"
      >
        {title}
      </motion.h2>
      {description && (
        <motion.p
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6, delay: 0.16 }}
          className="mt-3 text-balance text-ink-soft"
        >
          {description}
        </motion.p>
      )}
    </div>
  )
}