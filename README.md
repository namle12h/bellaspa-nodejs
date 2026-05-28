# Springweb Node Backend

Backend này đã được chuyển sang TypeScript theo mô hình MVC:

- `src/controllers` chỉ xử lý request/response.
- `src/services` chứa nghiệp vụ.
- `src/repositories` làm việc với Firestore.
- `src/routes` gom toàn bộ route.
- `src/config` chứa env, Firebase, Cloudinary, VNPay.

## Chạy local

1. Đảm bảo file [`node-backend/.env`](./.env) đã có sẵn.
2. Cài dependencies:

```bash
npm install
```

3. Chạy server:

```bash
npm run dev
```

## Deploy Cloud Run

Cloud Run cung cấp port qua biến môi trường `PORT`, và container cần lắng nghe đúng port đó. App này đã đọc `PORT` từ môi trường. citeturn0search0

### Deploy từ source

Nếu trong thư mục có Dockerfile, Cloud Run sẽ dùng nó khi deploy từ source. citeturn0search9

```bash
cd node-backend
gcloud run deploy springweb-node \
  --source . \
  --region REGION \
  --allow-unauthenticated \
  --set-env-vars JWT_SECRET=your-secret,JWT_EXPIRES_IN=2h,FRONTEND_URL=https://your-frontend-url,FIREBASE_PROJECT_ID=authenication-login,FIREBASE_WEB_API_KEY=your-web-api-key,VNPAY_TMN_CODE=VR28PNJC,VNPAY_URL=https://sandbox.vnpayment.vn/paymentv2/vpcpay.html,VNPAY_RETURN_URL=https://YOUR_CLOUD_RUN_URL/payment-return,CLOUDINARY_CLOUD_NAME=...,CLOUDINARY_API_KEY=...,CLOUDINARY_API_SECRET=...
```

### Firebase Secret

Đừng đưa service account JSON vào image. Cloud Run khuyến nghị dùng Secret Manager cho secrets. Bạn có thể lưu JSON của Firebase Admin SDK vào Secret Manager rồi inject thành biến `FIREBASE_SERVICE_ACCOUNT_JSON`. citeturn0search8

Ví dụ:

```bash
gcloud secrets create firebase-service-account-json --data-file=firebase-service-account.json
gcloud run services update springweb-node \
  --region REGION \
  --set-secrets FIREBASE_SERVICE_ACCOUNT_JSON=firebase-service-account-json:latest
```

### Deploy bằng image

```bash
docker build -t springweb-node .
docker tag springweb-node REGION-docker.pkg.dev/PROJECT_ID/REPO/springweb-node:latest
docker push REGION-docker.pkg.dev/PROJECT_ID/REPO/springweb-node:latest
gcloud run deploy springweb-node --image REGION-docker.pkg.dev/PROJECT_ID/REPO/springweb-node:latest --region REGION
```

## Ghi chú

- Node 24 được dùng trực tiếp với `--experimental-strip-types`, nên không cần build step riêng.
- Firebase service account đã được hỗ trợ qua `FIREBASE_SERVICE_ACCOUNT_JSON` hoặc `FIREBASE_SERVICE_ACCOUNT_PATH`.
- Frontend mặc định được redirect sang `http://localhost:5173` nếu `FRONTEND_URL` không được set.
