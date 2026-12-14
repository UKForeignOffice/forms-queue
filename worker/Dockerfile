# ----------------------------
# Stage 1
# Base image contains the updated OS and
# It also configures the non-root user that will be given permission to copied files/folders in every subsequent stages
FROM node:26-alpine AS base
RUN apk update && \
    apk upgrade && \
    apk add --no-cache bash git

# ----------------------------
# Stage 2
# Build stage
# In this layer we build the api server
FROM base AS build
WORKDIR /usr/src/app
COPY . .
RUN node .yarn/releases/yarn-4.0.2.cjs workspaces focus @forms-queue/worker
RUN node .yarn/releases/yarn-4.0.2.cjs workspace @forms-queue/worker build
# reinstall only production deps
RUN node .yarn/releases/yarn-4.0.2.cjs workspaces focus @forms-queue/worker --production


# ----------------------------
# Stage 3
# Build stage
# In this layer we copy the built output from stage 2, ensuring the docker image is as light as possible
FROM node:26-alpine AS dist
WORKDIR /usr/dist/app
RUN rm -rf /usr/local/lib/node_modules/npm /usr/local/include/node
COPY .yarn .yarn
COPY --from=build /usr/src/app/node_modules node_modules
COPY --from=build /usr/src/app/worker/config config
COPY --from=build /usr/src/app/worker/dist dist

USER node
EXPOSE 9000
CMD [ "node", "dist/index.js" ]
