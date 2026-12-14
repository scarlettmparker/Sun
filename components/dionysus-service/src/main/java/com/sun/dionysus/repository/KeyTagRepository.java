package com.sun.dionysus.repository;

import com.sun.base.repository.BaseRepository;
import com.sun.dionysus.model.KeyTagEntity;
import java.util.Optional;

public interface KeyTagRepository extends BaseRepository<KeyTagEntity> {

  Optional<KeyTagEntity> findBySlug(String slug);
}
