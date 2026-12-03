# Multi-stage hardened build matching package-lock.json and running as non-root
FROM node:20-alpine AS builder

WORKDIR /frontend

COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY public ./public
COPY src ./src

ARG REACT_APP_API_BASE_URL=""
ARG REACT_APP_KAKAO_MAP_APP_KEY=""
ARG REACT_APP_KAKAO_CHAT_URL="https://pf.kakao.com/_xoxlxdrxj/chat"
ENV REACT_APP_API_BASE_URL=${REACT_APP_API_BASE_URL} \
    REACT_APP_KAKAO_MAP_APP_KEY=${REACT_APP_KAKAO_MAP_APP_KEY} \
    REACT_APP_KAKAO_CHAT_URL=${REACT_APP_KAKAO_CHAT_URL} \
    GENERATE_SOURCEMAP=false

RUN npm run build

FROM node:20-alpine AS runtime

WORKDIR /frontend
COPY --from=builder --chown=node:node /frontend/build /frontend/build

USER node
EXPOSE 34812

CMD ["sh", "-c", "echo 'Frontend static bundle ready at /frontend/build' && sleep infinity"]
