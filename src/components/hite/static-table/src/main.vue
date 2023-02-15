<template>
  <el-table ref="table" style="width: 100%" fit :stripe="config.stripe" lazy :data="value" :default-sort="config.sort"
    @sort-change="sortChange" 
    @current-change="onSingleSelect" @selection-change="onSelectionChange" 
    @row-click="rowClick" @row-dblclick="rowDBClick">
    <template v-if="!readonly">
      <el-table-column type="selection" fixed="left" label width="50" align="center" v-if="config.selectMode == 'multi'">
			</el-table-column>
      <el-table-column label="选择" width="55" v-else-if="config.selectMode == 'single'">
        <template slot-scope="scope">
          <el-radio v-model="selection" :label="scope.row"><i></i></el-radio>
        </template>
      </el-table-column>
    </template>
    <template v-for="(column, index) in config.columns">
      <el-table-column show-overflow-tooltip v-if="column.hidden != true" :key="index" 
        :sortable="column.sortable != false" :prop="column.name" :fixed="column.fixed" :label="column.label"
        :width="column.widthFixed ? column.width : null" :min-width="(column.widthFixed ? 100 : column.width)">
        <template slot-scope="scope">
          <span v-if="column.type === Date">{{ showDate(getCellValue(scope.row, column.name), column)}}</span>
          <span v-else-if="column.type === 'enum'">
            <hite-enum v-model="scope.row[column.name]" :enum="column.enum" :options="column.options"></hite-enum>
          </span>
          <span v-else-if="column.type === 'orgnav'">
            <hite-org-nav :orgId="scope.row[column.name]"></hite-org-nav>
          </span>
          <span v-else-if="column.type === 'router'">
            <a @click="linkClick(scope.row, column)" style="color:#18AFFF">{{ getCellValue(scope.row, column.name) }}</a>
          </span>
          <span v-else-if="column.type === 'template'">
            <slot name="row" v-bind:row="scope.row" v-bind:column="column"
              v-bind:cell="getCellValue(scope.row, column.name)" v-bind:index="scope.rowIndex"></slot>
          </span>
          <span v-else-if="column.type === 'eval'">
            {{ evalCell(scope.row, scope.rowIndex, column.eval, scope) }}
          </span>
          <span v-else-if="column.type === 'ip'">
            <el-col>{{ getCellValue(scope.row, column.name) | ipFormate}}</el-col>
          </span>
          <span v-else-if="column.type === 'input'">
            <el-input :readonly="readonly" v-model="scope.row[column.name]"></el-input>
            <!-- <span v-else>{{ getCellValue(scope.row, column.name) }}</span> -->
          </span>
          <span v-else>{{ getCellValue(scope.row, column.name) }}</span>
        </template>
      </el-table-column>
    </template>

    <el-table-column fixed="right" v-if="config.operation.actions && config.operation.actions && config.operation.actions.length > 0" 
      :label="config.operation.label || '操作'" :width="config.operation.width || 80">
      <template slot-scope="scope">
        <el-tooltip effect="dark" :hide-after="2000" placement="top"
          v-for="(action, index) in activeActions(scope.row, scope.$index)" :key="index"
          :content="action.label" :enterable="false" >
          <svg-icon
                    v-if="scope.row.flag == '0'"
                    icon-class="account-deltrans"
                    style="width: 16px; height: 16px"
                    class-name="account-deltrans"
                  />
            <el-button style="margin-left:1px" size="mini" type="text" 
              :icon="action.icon" :disabled="action.disabled" @click="onRowAction(scope.row, scope.$index, action.act)">
              <span v-if="!action.icon">{{action.label}}</span>
              <svg-icon v-else-if="action.icon.indexOf('el-') != 0" :icon-class="action.icon" style="width: 16px; height: 16px"/>
              <i v-else :class="action.icon" style="width: 16px; height: 16px"/>
            </el-button>
        </el-tooltip>
      </template>
    </el-table-column>
  </el-table>
</template>

<script src="./main.js"></script>