package com.conectacaboverde.search;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
class SearchRankingTests {
 @Test void accentsMultiwordRankingAndPunctuation() {
   assertEquals("sao vicente",SearchRanking.normalize("  SÃO-VICENTE! "));
   assertEquals(124,SearchRanking.score("MÁQUINA costura","Máquina costura","","",""));
   assertTrue(SearchRanking.score("costura","Costura","","","")>SearchRanking.score("costura","Oficina","","costura",""));
   assertEquals(-1,SearchRanking.score("costura praia","Costura","","","Mindelo"));
   assertEquals(13,SearchRanking.score("costura praia","Oficina","Costura","","Praia"));
 }
}
