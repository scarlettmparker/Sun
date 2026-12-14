package com.sun.jocasta.service;

import com.sun.jocasta.model.AnswerEntity;
import com.sun.jocasta.model.QuestionEntity;
import com.sun.jocasta.repository.AnswerRepository;
import com.sun.jocasta.repository.QuestionRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@Transactional
public class JocastaAnswerService {

  private final AnswerRepository repository;
  private final QuestionRepository questionRepository;

  public JocastaAnswerService(AnswerRepository repository, QuestionRepository questionRepository) {
    this.repository = repository;
    this.questionRepository = questionRepository;
  }

  /**
   * Submits answer.
   *
   * @param entity - answer entity
   * @return saved
   */
  public AnswerEntity submit(AnswerEntity entity) {
    return repository.save(entity);
  }

  /**
   * Lists answers for several questions.
   *
   * @param questionIds - question ids
   * @param pageable - pagination
   * @return page
   */
  public Page<AnswerEntity> listByQuestions(Collection<UUID> questionIds, Pageable pageable) {
    return repository.findByQuestionIdIn(questionIds, pageable);
  }

  /**
   * Lists answers for questions linked to a remote object.
   *
   * @param remoteObject - remote object string
   * @param pageable - pagination
   * @return page
   */
  public Page<AnswerEntity> listByRemoteObject(String remoteObject, Pageable pageable) {
    List<UUID> questionIds = questionRepository.findByRemoteObject(remoteObject).stream()
        .map(QuestionEntity::getId)
        .toList();
    if (questionIds.isEmpty()) {
      return Page.empty(pageable);
    }
    return repository.findByQuestionIdIn(questionIds, pageable);
  }

  /**
   * Finds answer by id.
   *
   * @param id - answer id
   * @return entity
   */
  public Optional<AnswerEntity> findById(UUID id) {
    return repository.findById(id);
  }
}
