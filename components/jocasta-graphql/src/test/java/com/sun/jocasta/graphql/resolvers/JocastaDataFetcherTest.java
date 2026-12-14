package com.sun.jocasta.graphql.resolvers;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import com.sun.jocasta.codegen.types.Answer;
import com.sun.jocasta.codegen.types.AnswerInput;
import com.sun.jocasta.codegen.types.BulkCreateQuestionsResponse;
import com.sun.jocasta.codegen.types.LinkQuestionResponse;
import com.sun.jocasta.codegen.types.PagedAnswers;
import com.sun.jocasta.codegen.types.PagedQuestions;
import com.sun.jocasta.codegen.types.Question;
import com.sun.jocasta.codegen.types.QuestionInput;
import com.sun.jocasta.codegen.types.QuestionType;
import com.sun.jocasta.codegen.types.SubmitAnswerResponse;
import com.sun.jocasta.graphql.mappers.AnswerMapper;
import com.sun.jocasta.graphql.mappers.QuestionMapper;
import com.sun.jocasta.model.AnswerEntity;
import com.sun.jocasta.model.QuestionEntity;
import com.sun.jocasta.repository.QuestionRepository;
import com.sun.jocasta.service.JocastaAnswerService;
import com.sun.jocasta.service.JocastaQuestionService;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

@DisplayName("JocastaDataFetcher")
@ExtendWith(MockitoExtension.class)
class JocastaDataFetcherTest {

  @Mock private JocastaQuestionService questionService;
  @Mock private JocastaAnswerService answerService;
  @Mock private QuestionRepository questionRepository;
  @Mock private QuestionMapper questionMapper;
  @Mock private AnswerMapper answerMapper;

  @InjectMocks private JocastaDataFetcher fetcher;

  @Test
  @DisplayName("listQuestions with remoteObject returns paged")
  void listQuestions_withRemoteObject_returnsPaged() {
    QuestionEntity entity = new QuestionEntity();
    entity.setId(UUID.randomUUID());
    entity.setStem("What is ____ [concept]?");
    Page<QuestionEntity> page = new PageImpl<>(List.of(entity), PageRequest.of(0, 20), 1);
    when(questionService.listByRemoteObject(eq("briareus:post:123"), any())).thenReturn(page);
    Question mapped = Question.newBuilder().id(entity.getId().toString()).stem("What is ____ [concept]?").answer("a").build();
    when(questionMapper.map(entity)).thenReturn(mapped);

    PagedQuestions result = fetcher.listQuestions("briareus:post:123", null);

    assertThat(result.getItems()).hasSize(1);
    assertThat(result.getPageInfo().getTotalCount()).isEqualTo(1);
    verify(questionService).listByRemoteObject(eq("briareus:post:123"), any());
  }

  @Test
  @DisplayName("listQuestions without remoteObject returns all")
  void listQuestions_withoutRemoteObject_returnsAll() {
    QuestionEntity entity = new QuestionEntity();
    entity.setId(UUID.randomUUID());
    Page<QuestionEntity> page = new PageImpl<>(List.of(entity), PageRequest.of(0, 20), 1);
    when(questionRepository.findAll(any(PageRequest.class))).thenReturn(page);
    Question mapped = Question.newBuilder().id(entity.getId().toString()).stem("s").answer("a").build();
    when(questionMapper.map(entity)).thenReturn(mapped);

    PagedQuestions result = fetcher.listQuestions(null, null);

    assertThat(result.getItems()).hasSize(1);
  }

  @Test
  @DisplayName("locateQuestion returns when found")
  void locateQuestion_returnsWhenFound() {
    UUID id = UUID.randomUUID();
    QuestionEntity entity = new QuestionEntity();
    entity.setId(id);
    when(questionService.findById(id)).thenReturn(Optional.of(entity));
    Question mapped = Question.newBuilder().id(id.toString()).stem("s").answer("a").build();
    when(questionMapper.map(entity)).thenReturn(mapped);

    Question result = fetcher.locateQuestion(id.toString());

    assertThat(result).isEqualTo(mapped);
  }

  @Test
  @DisplayName("bulkCreateQuestions delegates via mapper")
  void bulkCreateQuestions_delegatesViaMapper() {
    QuestionInput input = QuestionInput.newBuilder()
        .type(QuestionType.FILL)
        .stem("What is ____ [concept]?")
        .answer("answer")
        .build();
    QuestionEntity entity = new QuestionEntity();
    entity.setStem("What is ____ [concept]?");
    QuestionEntity saved = new QuestionEntity();
    saved.setId(UUID.randomUUID());
    Question mapped = Question.newBuilder()
        .id(saved.getId().toString()).stem("What is ____ [concept]?").answer("answer").build();
    when(questionMapper.mapInput(input)).thenReturn(entity);
    when(questionService.createBulk(any())).thenReturn(List.of(saved));
    when(questionMapper.map(saved)).thenReturn(mapped);

    BulkCreateQuestionsResponse result = fetcher.bulkCreateQuestions(List.of(input));

    assertThat(result.getQuestions()).containsExactly(mapped);
    assertThat(result.getMessage()).isEqualTo("bulkCreateQuestions succeeded");
    verify(questionMapper).mapInput(input);
    verify(questionService).createBulk(any());
  }

  @Test
  @DisplayName("bulkCreateQuestions throws when empty")
  void bulkCreateQuestions_throwsWhenEmpty() {
    assertThatThrownBy(() -> fetcher.bulkCreateQuestions(List.of()))
        .isInstanceOf(IllegalArgumentException.class)
        .hasMessageContaining("Inputs required");
  }

  @Test
  @DisplayName("submitAnswer delegates via mapper")
  void submitAnswer_delegatesViaMapper() {
    UUID qid = UUID.randomUUID();
    QuestionEntity q = new QuestionEntity();
    q.setId(qid);
    when(questionService.findById(qid)).thenReturn(Optional.of(q));
    AnswerInput input = AnswerInput.newBuilder().myAnswer("my").correct(true).correctAnswer("corr").build();
    AnswerEntity mapped = new AnswerEntity();
    mapped.setQuestionId(qid);
    when(answerMapper.mapInput(qid.toString(), input)).thenReturn(mapped);
    AnswerEntity saved = new AnswerEntity();
    saved.setId(UUID.randomUUID());
    Answer mappedAnswer = Answer.newBuilder()
        .id(saved.getId().toString()).questionId(qid.toString())
        .myAnswer("my").correct(true).correctAnswer("corr").build();
    when(answerService.submit(mapped)).thenReturn(saved);
    when(answerMapper.map(saved)).thenReturn(mappedAnswer);

    SubmitAnswerResponse result = fetcher.submitAnswer(qid.toString(), input);

    assertThat(result.getAnswer()).isEqualTo(mappedAnswer);
    verify(answerMapper).mapInput(qid.toString(), input);
    verify(answerService).submit(mapped);
  }

  @Test
  @DisplayName("submitAnswer throws when question missing")
  void submitAnswer_throwsWhenQuestionMissing() {
    UUID qid = UUID.randomUUID();
    when(questionService.findById(qid)).thenReturn(Optional.empty());
    AnswerInput input = AnswerInput.newBuilder().myAnswer("my").correct(true).correctAnswer("corr").build();

    assertThatThrownBy(() -> fetcher.submitAnswer(qid.toString(), input))
        .isInstanceOf(IllegalArgumentException.class)
        .hasMessageContaining("Question not found");
  }

  @Test
  @DisplayName("linkQuestion delegates")
  void linkQuestion_delegates() {
    UUID qid = UUID.randomUUID();
    QuestionEntity entity = new QuestionEntity();
    entity.setId(qid);
    when(questionService.linkQuestion(qid, "briareus:post:999")).thenReturn(Optional.of(entity));

    LinkQuestionResponse result = fetcher.linkQuestion(qid.toString(), "briareus:post:999");

    assertThat(result.getId()).isEqualTo(qid.toString());
  }

  @Test
  @DisplayName("listAnswers returns paged and defaults to newest first")
  void listAnswers_returnsPaged() {
    UUID qid = UUID.randomUUID();
    AnswerEntity entity = new AnswerEntity();
    entity.setId(UUID.randomUUID());
    entity.setQuestionId(qid);
    Page<AnswerEntity> page = new PageImpl<>(List.of(entity), PageRequest.of(0, 20), 1);
    when(answerService.listByQuestions(eq(List.of(qid)), any())).thenReturn(page);
    Answer mapped = Answer.newBuilder()
        .id(entity.getId().toString()).questionId(qid.toString()).myAnswer("my").correct(true).correctAnswer("c").build();
    when(answerMapper.map(entity)).thenReturn(mapped);

    PagedAnswers result = fetcher.listAnswers(List.of(qid.toString()), null);

    assertThat(result.getItems()).hasSize(1);
    ArgumentCaptor<Pageable> pageableCaptor = ArgumentCaptor.forClass(Pageable.class);
    verify(answerService).listByQuestions(eq(List.of(qid)), pageableCaptor.capture());
    Sort.Order order = pageableCaptor.getValue().getSort().getOrderFor("createdAt");
    assertThat(order).isNotNull();
    assertThat(order.getDirection()).isEqualTo(Sort.Direction.DESC);
  }

  @Test
  @DisplayName("listAnswers returns empty when no ids are given")
  void listAnswers_emptyReturnsEmpty() {
    PagedAnswers result = fetcher.listAnswers(List.of(), null);

    assertThat(result.getItems()).isEmpty();
    verifyNoInteractions(answerService);
  }

  @Test
  @DisplayName("listAnswersByRemoteObject returns paged answers")
  void listAnswersByRemoteObject_returnsPaged() {
    UUID qid = UUID.randomUUID();
    AnswerEntity entity = new AnswerEntity();
    entity.setId(UUID.randomUUID());
    entity.setQuestionId(qid);
    Page<AnswerEntity> page = new PageImpl<>(List.of(entity), PageRequest.of(0, 20), 1);
    when(answerService.listByRemoteObject(eq("briareus:post:1"), any())).thenReturn(page);
    Answer mapped = Answer.newBuilder()
        .id(entity.getId().toString()).questionId(qid.toString())
        .myAnswer("my").correct(true).correctAnswer("c").build();
    when(answerMapper.map(entity)).thenReturn(mapped);

    PagedAnswers result = fetcher.listAnswersByRemoteObject("briareus:post:1", null);

    assertThat(result.getItems()).containsExactly(mapped);
    ArgumentCaptor<Pageable> pageableCaptor = ArgumentCaptor.forClass(Pageable.class);
    verify(answerService).listByRemoteObject(eq("briareus:post:1"), pageableCaptor.capture());
    Sort.Order order = pageableCaptor.getValue().getSort().getOrderFor("createdAt");
    assertThat(order).isNotNull();
    assertThat(order.getDirection()).isEqualTo(Sort.Direction.DESC);
  }

  @Test
  @DisplayName("listAnswersByRemoteObject returns empty when remote object is blank")
  void listAnswersByRemoteObject_blankReturnsEmpty() {
    PagedAnswers result = fetcher.listAnswersByRemoteObject(" ", null);

    assertThat(result.getItems()).isEmpty();
    verifyNoInteractions(answerService);
  }
}
