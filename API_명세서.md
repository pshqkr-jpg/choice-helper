# Choice Helper API 명세서

> Base URL: `https://choice-helper.pshqkr.workers.dev`

---

## POST /resolve — 카테고리 자동 분류

중국어 상품명+옵션을 받아 ERP 카테고리 코드(cate1cd/cate2cd)를 반환합니다.

### 요청

- **Method**: `POST` (또는 `GET` 쿼리스트링)
- **Content-Type**: `application/json`

### 요청 파라미터

| 필드 | 타입 | 필수 | 설명 |
|------|------|------|------|
| `bdvcd` | string | **필수** | 업체 구분 코드 (예: `"23"`) |
| `itemName` | string | **필수** | 상품명 (중국어) |
| `itemOptions` | string | 선택 | 옵션 정보 (색상, 사이즈 등) |
| `thumbnailUrl` | string | 선택 | 상품 썸네일 이미지 URL |

### 응답 result 필드

| 필드 | 타입 | 설명 |
|------|------|------|
| `cate1cd` | string | ERP 대분류 코드 (예: `"01"`, `"02"`) |
| `cate2cd` | string | ERP 소분류 코드 (예: `"03"`) |
| `manualReview` | boolean | `true`이면 사람이 확인 필요 |
| `note` | string? | 참고사항 (manualReview 사유 등, 없으면 없음) |

---

### 요청 예시 (POST)

```json
POST /resolve
Content-Type: application/json

{
  "bdvcd": "23",
  "itemName": "加绒卫衣女冬季新款",
  "itemOptions": "黑色, 白色, S, M, L, XL",
  "thumbnailUrl": "https://example.com/image.jpg"
}
```

### 응답 예시 (성공)

```json
{
  "ok": true,
  "result": {
    "cate1cd": "02",
    "cate2cd": "09",
    "manualReview": false
  }
}
```

### 응답 예시 (manualReview)

```json
{
  "ok": true,
  "result": {
    "cate1cd": "03",
    "cate2cd": "02",
    "manualReview": true,
    "note": "남녀 공용 상품으로 보임"
  }
}
```

### 요청 예시 (GET)

```
GET /resolve?bdvcd=23&itemName=加绒卫衣女冬季新款&itemOptions=黑色,白色&thumbnailUrl=https://example.com/image.jpg
```

---

## 에러 응답

### bdvcd 누락 (400)

```json
{
  "ok": false,
  "error": "bdvcd 파라미터가 필요합니다."
}
```

### 허가되지 않은 bdvcd (403)

```json
{
  "ok": false,
  "error": "허가되지 않은 bdvcd입니다: 99",
  "allowed": ["23"]
}
```

### itemName 누락 (400)

```json
{
  "ok": false,
  "error": "itemName 파라미터가 필요합니다."
}
```

### AI 분류 실패 (500)

```json
{
  "ok": false,
  "error": "AI 분류에 실패했습니다."
}
```

---

## C# 호출 예시 (HttpClient)

```csharp
using var client = new HttpClient();

var payload = new
{
    bdvcd = "23",
    itemName = "加绒卫衣女冬季新款",
    itemOptions = "黑色, 白色, S, M, L, XL",
    thumbnailUrl = "https://example.com/image.jpg"
};

var json = JsonSerializer.Serialize(payload);
var content = new StringContent(json, Encoding.UTF8, "application/json");

var response = await client.PostAsync(
    "https://choice-helper.pshqkr.workers.dev/resolve",
    content
);

var result = await response.Content.ReadAsStringAsync();
// result 예: {"ok":true,"result":{"cate1cd":"02","cate2cd":"09","manualReview":false}}
```
