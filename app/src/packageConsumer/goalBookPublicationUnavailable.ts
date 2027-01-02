import type * as Repository from '../utils/goalBookPublicationRegistry'

// The books of the repository are not part of an installed curriculum package. It offers no way to them and carries no
// ID of a repository curriculum. The whole surface stays, because Vite also links modules that it removes later.
export const GOAL_BOOK_EDITION: typeof Repository.GOAL_BOOK_EDITION = 'course-blocks-v1'
export const GOAL_BOOKS: typeof Repository.GOAL_BOOKS = []
export const MAX_GOAL_BOOK_DESCRIPTION_LENGTH: typeof Repository.MAX_GOAL_BOOK_DESCRIPTION_LENGTH = 20_000
export const goalBookDefinitionById: typeof Repository.goalBookDefinitionById = () => undefined
export const goalBookDefinitionByLandscapeId: typeof Repository.goalBookDefinitionByLandscapeId = () => undefined
export const goalBookDefinitionForLanguage: typeof Repository.goalBookDefinitionForLanguage = () => undefined
export const goalBookRoute: typeof Repository.goalBookRoute = () => { throw new Error('An installed curriculum package has no learning goal books') }
