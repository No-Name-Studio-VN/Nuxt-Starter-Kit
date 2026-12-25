<template>
  <div class="min-h-screen bg-background text-foreground">
    <SiteHeader />

    <!-- Main Content -->
    <main>
      <slot />
    </main>

    <SiteFooter />

    <BackToTop />
  </div>
</template>
