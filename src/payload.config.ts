import path from 'path'
import { fileURLToPath } from 'url'
import { buildConfig } from 'payload'
import { sharpTransformer } from '@payloadcms/transformer-sharp'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { mcpPlugin } from '@payloadcms/plugin-mcp'
import { en as adminLanguage } from '@payloadcms/translations/languages/en'
import { platformCollections } from './collections/Platform'
import { Admins } from './collections/Admins'
import { Media } from './collections/Media'
import { Folders } from './collections/Folders'
import { Tags } from './collections/Tags'
import { migrations } from './migrations'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  secret: process.env.PAYLOAD_SECRET || '',
  serverURL: process.env.NEXT_PUBLIC_SITE_URL || undefined,
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URL || '' },
    // Development: schema is pushed automatically. Production: committed migrations in
    // src/migrations run on boot. After changing a collection, run
    // `pnpm payload migrate:create <name>` and commit the generated files.
    push: process.env.NODE_ENV !== 'production',
    prodMigrations: migrations,
  }),
  editor: lexicalEditor(),
  upload: { transformers: [sharpTransformer()] },
  admin: {
    user: Admins.slug,
    constrainWidth: true,
    dashboard: {
      widgets: [],
      defaultLayout: [
        { widgetSlug: 'activity', width: 'full' },
        { widgetSlug: 'collections', width: 'full' },
      ],
    },
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  i18n: {
    fallbackLanguage: 'en',
    supportedLanguages: { en: adminLanguage },
  },
  collections: [Admins, Media, Folders, Tags, ...platformCollections],
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  localization: {
    locales: [{ code: 'en', label: 'English' }],
    fallback: true,
    defaultLocale: 'en',
  },
  plugins: [mcpPlugin({})],
})
