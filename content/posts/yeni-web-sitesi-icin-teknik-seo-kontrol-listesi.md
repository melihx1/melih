---
slug: yeni-web-sitesi-icin-teknik-seo-kontrol-listesi
lang: tr
date: 2026-12-08
category: digital-world
title: Yeni Bir Web Sitesi İçin Teknik SEO Kontrol Listesi
seoTitle: Teknik SEO Kontrol Listesi — Yeni Web Siteleri İçin
description: Yeni yayına alınan bir web sitesinin arama motorlarında doğru taranması ve indekslenmesi için kontrol edilmesi gereken temel teknik SEO adımları.
focusKeyword: teknik SEO kontrol listesi
image: ""
imageAlt: Teknik SEO kontrol listesini simgeleyen soyut görsel
---
Yeni bir web sitesi yayına aldığınızda içerik kadar önemli olan bir konu daha vardır: Arama motorlarının sitenizi doğru şekilde bulabilmesi, tarayabilmesi ve anlayabilmesi. Bu yazıda yeni siteler için uyguladığım teknik SEO kontrol listesini paylaşıyorum.

## 1. HTTPS ve tek bir adres

Siteniz HTTPS üzerinden açılmalı ve tek bir adres sürümü kullanmalı. `http` ile `https`, `www` ile `www` olmayan sürümler aynı içeriği gösteriyorsa, bunlar kalıcı (301) yönlendirmelerle tek bir sürümde birleştirilmelidir.

## 2. robots.txt dosyası

`robots.txt`, arama motoru botlarına sitenin hangi bölümlerini tarayabileceklerini söyler. Yanlışlıkla bütün siteyi engelleyen tek bir satır, haftalarca görünmez kalmanıza neden olabilir. Dosyanın sonuna site haritanızın adresini eklemeyi unutmayın.

## 3. XML site haritası

Site haritası, indekslenmesini istediğiniz sayfaların listesidir. Yalnızca gerçekten önemli ve erişilebilir sayfaları ekleyin; yönlendirilen, hata veren veya kopya sayfalar site haritasında yer almamalıdır. Haritayı Google Search Console’a göndermek, sürecin takibini kolaylaştırır.

## 4. Benzersiz başlık ve açıklamalar

Her sayfanın kendine ait bir `title` etiketi ve meta açıklaması olmalı. Başlık sayfanın konusunu net biçimde anlatmalı; açıklama ise arama sonucunda kullanıcıyı tıklamaya ikna edecek kısa bir özet sunmalı.

## 5. Canonical etiketleri

Aynı içerik birden fazla adresten erişilebiliyorsa, `canonical` etiketi arama motorlarına hangi adresin asıl olduğunu söyler. Her sayfada kendi asıl adresini gösteren bir canonical etiketi kullanmak iyi bir alışkanlıktır.

## 6. Çok dilli siteler için hreflang

Siteniz birden fazla dilde yayın yapıyorsa, `hreflang` etiketleri her dil sürümünün birbirine bağlanmasını sağlar. Böylece Türkçe arama yapan kullanıcıya Türkçe sayfa, İngilizce arama yapan kullanıcıya İngilizce sayfa gösterilir.

## 7. Başlık hiyerarşisi

Her sayfada tek bir `H1` bulunmalı ve alt başlıklar mantıklı bir sırayla (`H2`, `H3`) ilerlemeli. Bu yapı hem okuyucular hem de arama motorları için içeriğin iskeletini oluşturur.

## 8. Hız ve Core Web Vitals

Sayfa hızı kullanıcı deneyiminin önemli bir parçasıdır. Görselleri WebP gibi modern formatlarda sunmak, ekranda görünmeyen görselleri geç yüklemek (lazy loading) ve gereksiz JavaScript’ten kaçınmak, LCP, CLS ve INP metriklerini olumlu etkiler.

## 9. Yapısal veri

JSON-LD formatında eklenen yapısal veriler, sayfanın ne hakkında olduğunu arama motorlarına açıkça anlatır. Ancak yapısal veriler sayfadaki gerçek içerikle tutarlı olmalı; olmayan değerlendirme puanları veya yanlış bilgiler eklenmemelidir.

## 10. Kırık bağlantılar ve 404 sayfası

Kırık iç bağlantılar hem kullanıcıyı hem de tarayıcı botları çıkmaza sokar. Yayın öncesinde bağlantıları kontrol edin ve kullanıcıyı ana sayfaya yönlendiren yardımcı bir 404 sayfası hazırlayın.

## Sonuç

Teknik SEO tek seferlik bir iş değil, düzenli bakım gerektiren bir temeldir. Bu liste, sağlam bir başlangıç için yeterli bir çerçeve sunar. Hiçbir teknik çalışma arama sonuçlarında belirli bir sıralamayı garanti etmez; ancak iyi bir temel, kaliteli içeriğin bulunabilmesinin ön koşuludur.
