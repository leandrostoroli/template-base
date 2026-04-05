import { createSchema, createYoga } from 'graphql-yoga'
import { resolvers } from './resolvers'

interface NextContext {
  params: Promise<Record<string, string>>
}

const { handleRequest } = createYoga<NextContext>({
  schema: createSchema({
    typeDefs: /* GraphQL */ `
      type User {
        id: String!
        email: String!
        name: String
        createdAt: String!
      }

      type SignupResult {
        success: Boolean!
        user: User
        message: String
      }

      type LoginResult {
        success: Boolean!
        user: User
        message: String
      }

      type Query {
        hello: String
      }

      type Mutation {
        signup(email: String!, password: String!, name: String!): SignupResult!
        login(email: String!, password: String!): LoginResult!
      }
    `,
    resolvers
  }),

  // Configure Yoga to use the correct endpoint
  graphqlEndpoint: '/api/graphql',

  // Yoga needs to know how to create a valid Next response
  fetchAPI: { Response }
})

export { handleRequest as GET, handleRequest as POST, handleRequest as OPTIONS }