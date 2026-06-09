---
layout: base.njk
title: Writing
description: Notes and write-ups.
permalink: /writing/
---

# Writing

{% set posts = collections.posts | reverse %}
{% if posts | length %}
<ul class="entries">
{% for post in posts %}
  <li class="entry">
    <div class="entry-date"><time datetime="{{ post.date | isoDate }}">{{ post.date | readableDate }}</time></div>
    <div class="entry-body">
      <a class="entry-title" href="{{ post.url | url }}">{{ post.data.title }}</a>
      {% if post.data.description %}<p class="entry-desc">{{ post.data.description }}</p>{% endif %}
    </div>
  </li>
{% endfor %}
</ul>
{% else %}
Nothing published yet. When there is, it'll show up here.
{% endif %}
