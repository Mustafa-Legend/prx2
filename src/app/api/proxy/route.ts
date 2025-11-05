import { NextRequest } from 'next/server';

// تكوين بسيط
const config = {
  ALLOWED_HOSTS: ['example.com', 'google.com', 'github.com', 'fast.com', 'httpbin.org'],
  STRIP_SECURITY_HEADERS: true,
};

function getRandomUserAgent(): string {
  const userAgents = [
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  ];
  return userAgents[Math.floor(Math.random() * userAgents.length)];
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const targetUrl = searchParams.get('url');

    console.log('🔍 Proxy request for:', targetUrl);

    if (!targetUrl) {
      return new Response('Missing target URL', { status: 400 });
    }

    // التحقق من الرابط
    let parsedUrl;
    try {
      parsedUrl = new URL(targetUrl);
    } catch {
      return new Response('Invalid URL', { status: 400 });
    }

    // التحقق من النطاقات المسموحة
    const host = parsedUrl.hostname;
    if (!config.ALLOWED_HOSTS.includes(host)) {
      return new Response(`Domain ${host} is not allowed`, { status: 403 });
    }

    // إعداد طلب fetch
    const fetchOptions = {
      headers: {
        'User-Agent': getRandomUserAgent(),
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5',
      },
    };

    console.log('🌐 Fetching:', targetUrl);

    const response = await fetch(targetUrl, fetchOptions);
    
    if (!response.ok) {
      return new Response(`Error: ${response.status}`, { status: response.status });
    }

    // الحصول على المحتوى
    const contentType = response.headers.get('content-type') || '';
    const body = await response.text();

    // معالجة ال headers
    const newHeaders = new Headers();

    // نسخ ال headers مع إزالة headers الأمان
    response.headers.forEach((value, key) => {
      const lowerKey = key.toLowerCase();
      
      if (config.STRIP_SECURITY_HEADERS && [
        'content-security-policy',
        'x-frame-options', 
        'x-content-type-options'
      ].includes(lowerKey)) {
        return;
      }

      if (lowerKey === 'content-type') {
        newHeaders.set('content-type', value);
      } else if (lowerKey === 'set-cookie') {
        // تعديل الكوكيز
        const adjusted = value.replace(/;?\s*Domain=[^;]+/gi, '');
        newHeaders.append('set-cookie', adjusted);
      }
    });

    // إضافة headers للـ CORS
    newHeaders.set('Access-Control-Allow-Origin', '*');
    newHeaders.set('Access-Control-Allow-Methods', 'GET, OPTIONS');

    console.log('✅ Sending response for:', targetUrl);

    return new Response(body, {
      status: response.status,
      headers: newHeaders,
    });

  } catch (error) {
    console.error('❌ Proxy error:', error);
    return new Response('Proxy server error', { status: 500 });
  }
}

export async function OPTIONS() {
  return new Response(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': '*',
    },
  });
}