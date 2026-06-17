import { Link } from 'react-router-dom'

function NotFoundPage() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-4">
      <h1 className="text-8xl font-display font-semibold text-secondary-200">
        404
      </h1>
      <h2 className="text-2xl font-display font-semibold text-secondary-900 mt-4 mb-2">
        Page Not Found
      </h2>
      <p className="text-secondary-600 mb-8 text-center">
        Sorry, we could not find the page you are looking for.
      </p>
      <Link to="/" className="btn-primary">
        Go Home
      </Link>
    </div>
  )
}

export default NotFoundPage
