<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>@yield('title') - KanGO</title>
    <style>
        * { box-sizing: border-box; }
        body {
            margin: 0; min-height: 100vh; display: flex; align-items: center; justify-content: center;
            padding: 24px; background: #f3f7f2; color: #1b2b22;
            font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
        }
        main { width: 100%; max-width: 420px; background: #fff; border-radius: 20px; padding: 32px; border: 1px solid #e1e4dd; }
        .brand { margin: 0 0 24px; font-size: 26px; font-weight: 700; color: #2a6b4a; letter-spacing: -0.02em; }
        .code { margin: 0; font-size: 12px; font-weight: 600; letter-spacing: .08em; color: #2a6b4a; }
        h1 { margin: 8px 0 8px; font-size: 24px; line-height: 1.25; }
        p.msg { margin: 0 0 24px; font-size: 14px; line-height: 1.6; color: #5d6a62; }
        a.btn {
            display: inline-block; padding: 12px 20px; border-radius: 12px; background: #2a6b4a; color: #fff;
            font-size: 14px; font-weight: 600; text-decoration: none;
        }
        a.btn:hover { background: #245c40; }
    </style>
</head>
<body>
    <main>
        <p class="brand">KanGO</p>
        <p class="code">@yield('code')</p>
        <h1>@yield('heading')</h1>
        <p class="msg">@yield('message')</p>
        <a class="btn" href="{{ url('/') }}">Kembali ke beranda</a>
    </main>
</body>
</html>
